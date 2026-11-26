import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder} from 'meshoptimizer';import sharp from 'sharp';
await MeshoptDecoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const d=await io.read(process.argv[2]);for(const t of d.getRoot().listTextures()){if(t.getName()!='marbury-rev')continue;const i=t.getImage();console.log(t.getMimeType(),await sharp(i).metadata().then(m=>[m.width,m.height]));await sharp(i).resize(800).toFile('../rev-chk.jpg');}
