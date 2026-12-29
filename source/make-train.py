import bpy, json, numpy as np, base64, math
from pathlib import Path
from mathutils import Vector

import sys, tempfile
if not bpy.app.background:
    raise RuntimeError("Use a new Blender background process to preserve your open scene.")
args=sys.argv[sys.argv.index('--')+1:]
if len(args)!=2:
    raise RuntimeError("Supply train.json and an unused output.blend filename after --")
src=Path(args[0]).resolve()
dest=Path(args[1]).resolve()
if dest.exists() or dest.suffix!='.blend':
    raise FileExistsError("Select a new .blend file")
data=json.loads(src.read_text(encoding="utf-8"))
bpy.ops.wm.read_factory_settings(use_empty=True)
temporary=tempfile.TemporaryDirectory()
root=Path(temporary.name)
scene=bpy.context.scene
scene.render.fps=30
scene.frame_end=2160
scene.unit_settings.system='METRIC'
scene.view_settings.view_transform='Standard'

mats={}; obs=[]; nfaces=0;tracks=0
def mat(style,rgb,tag):
    key=style,tuple(rgb),tag
    if key in mats:return mats[key]
    m=bpy.data.materials.new(tag or (style+' · %03d'%len(mats)))
    alpha=.24 if style=='Window' else 1
    m.diffuse_color=(*rgb,alpha)
    m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*rgb,1)
    bs.inputs['Roughness'].default_value=.17 if alpha<1 else .34 if style=='Enamel' else .72
    bs.inputs['Alpha'].default_value=alpha
    if alpha<1:
        m.surface_render_method='BLENDED'
        m.use_transparency_overlap=False
    if style=='Lamp':
        bs.inputs['Emission Color'].default_value=(*rgb,1)
        bs.inputs['Emission Strength'].default_value=.56
    if tag:
        f=root/('Map_%03d.png'%len(mats))
        f.write_bytes(base64.b64decode(data['maps'][tag]))
        img=bpy.data.images.load(str(f))
        img.pack()
        img.filepath='//textures/'+f.name
        for packed in img.packed_files:
            packed.filepath=img.filepath
        node=m.node_tree.nodes.new('ShaderNodeTexImage')
        node.location=(-550,360)
        node.image=img
        m.node_tree.links.new(node.outputs[0],bs.inputs['Base Color'])
        m.node_tree.links.new(node.outputs[1],bs.inputs['Alpha'])
    mats[key]=m
    return m
def read(o,k,n=3,fmt='<f4'):
    return np.frombuffer(base64.b64decode(o[k]),dtype=fmt).reshape(-1,n)
def axis(a):
    return (a[0],-a[2],a[1])
def conv(a):
    out=a[:,[0,2,1]].copy()
    out[:,1]*=-1
    return out
for it in data['items']:
    name=it['name']
    p=obs[it['parent']] if it['parent']!=-1 else None
    mesh=None
    if 'P' in it:
        name=p.name.split('.')[0]+' · '+it.get('tag',it['style'])
        points=conv(read(it,'P'))
        idx=read(it,'I',3,'<u4') if 'I' in it else np.arange(len(points),dtype='i4').reshape(-1,3)
        nfaces+=len(idx)
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(points.tolist(),[],idx.tolist())
        if 'C' in it:
            colors=read(it,'C')[idx[:,0]].round(5)
            palette,which=np.unique(colors,axis=0,return_inverse=True)
        else:
            palette=[it['tint']]; which=None
        for rgb in palette:
            mesh.materials.append(mat(it['style'],rgb,it.get('tag')))
        if which is not None:mesh.polygons.foreach_set('material_index',which.ravel().astype('i4'))
        if 'uv' in it:
            uvmap=mesh.uv_layers.new(name='UVMap')
            uvmap.data.foreach_set('uv',read(it,'uv',2)[idx.ravel()].ravel())
        if 'N' in it:
            mesh.polygons.foreach_set('use_smooth',np.ones(len(idx),dtype=bool))
            mesh.normals_split_custom_set_from_vertices(conv(read(it,'N')).tolist())
        mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(ob);obs.append(ob)
    if mesh is None:ob.empty_display_size=.087
    if p:ob.parent=p
    ob.location=axis(it['position'])
    x,y,z,w=it['rotation']
    ob.rotation_mode='QUATERNION';ob.rotation_quaternion=(w,x,-z,y)
    ob.rotation_mode='YZX'
    s=it['scale']
    ob.scale=(s[0],s[2],s[1]) if it['visible'] else (0,0,0)
    channels=it.get('channels',[])
    if channels:
        tracks+=1
        act=bpy.data.actions.new(name=ob.name+' · 17.12')
        anim=ob.animation_data_create()
        slot=act.slots.new('OBJECT',ob.name)
        anim.action=act;anim.action_slot=slot
        strip=act.layers.new('Motion').strips.new(type='KEYFRAME')
        bag=strip.channelbag(slot,ensure=True)
        for ch in channels:
            fc=bag.fcurves.new({'L':'location','R':'rotation_euler','S':'scale'}[ch['f']],index=ch['k'])
            k=np.array(ch['keys'],dtype=np.float32)
            fc.keyframe_points.add(len(k))
            fc.keyframe_points.foreach_set('co',k.ravel())
            for cp in fc.keyframe_points:cp.interpolation='CONSTANT' if ch['f']=='S' else 'LINEAR'
            fc.update()
for t,label in [(0,'海上追车'),(1.5,'制动'),(16,'潮待駅'),(17.8,'开门'),(19.3,'停靠'),(46,'关门'),(48,'闭锁'),(50,'发车'),(62,'远去')]:
    scene.timeline_markers.new(label,frame=round(t*30)+1)
scene.frame_set(481)
for screen in bpy.data.screens:
    for area in screen.areas:
        for space in area.spaces:
            if space.type=='FILE_BROWSER' and space.params:
                # Clear the local directory including the unused part of the saved field.
                space.params.directory=b'/'*900
                space.params.directory=b'//'
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.overlay.show_overlays=False
            v.shading.color_type='MATERIAL'
            v.shading.show_cavity=True
            v.region_3d.view_distance=27
            v.region_3d.view_location=(2.6,0,2)
            v.region_3d.view_rotation=Vector((-1,-1.35,-.44)).to_track_quat('-Z','Y')
bpy.context.preferences.filepaths.save_version=0
print('SUMMARY',nfaces,len(obs),len(mats),tracks)
bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)

temporary.cleanup()
