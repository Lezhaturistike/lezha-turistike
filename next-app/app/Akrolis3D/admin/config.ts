import {defineConfig} from 'sanity';
import {structureTool} from 'sanity/structure';
import {akrolisLayer,akrolisSettings} from './schema';
export default defineConfig({
 name:'akrolis3d',title:'Akrolis 3D · Administrim',basePath:'/Akrolis3D/admin',projectId:'ko1ud3ml',dataset:'production',
 plugins:[structureTool({structure:S=>S.list().title('Akrolis 3D').items([
  S.listItem().title('Shtresat dhe konfigurimi').id('settings').child(S.document().schemaType('akrolisSettings').documentId('akrolis3d-settings').title('Menaxhimi i Akrolis 3D'))
 ])})],
 schema:{types:[akrolisLayer,akrolisSettings]},
 document:{newDocumentOptions:options=>options.filter(o=>o.templateId!=='akrolisSettings'),actions:(actions,context)=>context.schemaType==='akrolisSettings'?actions.filter(a=>!['delete','duplicate','unpublish'].includes(a.action||'')):actions}
});
