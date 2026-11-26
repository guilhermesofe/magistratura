// KTX2/Basis exige lados múltiplos de 4: ajusta (no máximo 3 px) as texturas que não são
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';import sharp from 'sharp';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const d=await io.read(process.argv[2]);
for(const t of d.getRoot().listTextures()){const m=await sharp(t.getImage(),{limitInputPixels:false}).metadata();const w=m.width-m.width%4,h=m.height-m.height%4;
 if(w!==m.width||h!==m.height){t.setImage(await sharp(t.getImage(),{limitInputPixels:false}).resize(w,h,{fit:'fill'}).jpeg({quality:95}).toBuffer());console.log('ajustada',t.getName(),m.width,m.height,'->',w,h);}}
import {EXTMeshoptCompression} from '@gltf-transform/extensions';
d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});
await io.write(process.argv[3],d);
