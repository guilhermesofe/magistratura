// devolve em JPEG (original) as obras fotográficas: Liberdade e Magna Charta
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const [,,orig,ktx,sai]=process.argv;const a=await io.read(orig),b=await io.read(ktx);
const src=Object.fromEntries(a.getRoot().listTextures().map(t=>[t.getName(),t]));
for(const t of b.getRoot().listTextures()){if(!/^(liberdade|magna)/.test(t.getName()))continue;const o=src[t.getName()];t.setImage(o.getImage()).setMimeType(o.getMimeType());console.log('jpeg',t.getName(),o.getImage().length);}
b.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});
await io.write(sai,b);
