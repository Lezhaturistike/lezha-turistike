import {defineConfig} from 'sanity';
import {structureTool} from 'sanity/structure';
import {akrolisLayer,akrolisSettings} from './schema';
export default function makeConfig(preview:boolean){return defineConfig({
 name:'akrolis3d',title:preview?'Akrolis 3D · Preview – administrim testues':'Akrolis 3D · Administrim',basePath:'/Akrolis3D/admin',projectId:'ko1ud3ml',dataset:'production',
 plugins:[structureTool({structure:S=>S.list().title('Akrolis 3D').items([
  S.listItem().title('Shtresat dhe konfigurimi').id('settings').child(S.document().schemaType('akrolisSettings').documentId(preview?'akrolis3d-advanced-preview':'akrolis3d-settings').title('Menaxhimi i Akrolis 3D'))
 ])})],
 schema:{types:[akrolisLayer,akrolisSettings]},
 document:{newDocumentOptions:options=>options.filter(o=>o.templateId!=='akrolisSettings'),actions:(actions,context)=>context.schemaType==='akrolisSettings'?actions.filter(a=>!['delete','duplicate','unpublish'].includes(a.action||'')):actions}
});}
