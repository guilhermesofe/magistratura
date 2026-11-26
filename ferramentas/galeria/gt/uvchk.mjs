import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder} from 'meshoptimizer';
await MeshoptDecoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const d=await io.read(process.argv[2]);
for(const n of d.getRoot().listNodes()){if(!/marbury_(o|l)/.test(n.getName()))continue;const p=n.getMesh().listPrimitives()[0];const uv=p.getAttribute('TEXCOORD_0'),po=p.getAttribute('POSITION');
const m=p.getMaterial();console.log(n.getName(),po.getCount(),m.getName(),m.getBaseColorTexture()?.getName(),m.getBaseColorTexture()?.getImage()?.length,[0,1,2,3,4,5].map(i=>uv.getElement(i,[]).map(v=>v.toFixed(2)).join(',')).join(' | '),n.getScale(), po.getMin([]),po.getMax([]));}
