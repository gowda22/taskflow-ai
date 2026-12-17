import app,{connectDatabase} from '../server/src/index.js';
export default async function handler(req,res){
const url=new URL(req.url,'http://localhost');
const route=url.searchParams.get('__taskflow_route');
if(route!==null){url.searchParams.delete('__taskflow_route');req.url='/api/'+route+(url.searchParams.size?'?'+url.searchParams.toString():'');}
try{await connectDatabase();}catch{return res.status(503).json({error:'Database unavailable. Check deployment configuration.'});}
return app(req,res);
}