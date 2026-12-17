import {z} from 'zod';
const email=z.string().trim().email().max(254).transform(s=>s.toLowerCase());
export const registerSchema=z.object({name:z.string().trim().min(2).max(80),email,password:z.string().min(8).max(72).refine(s=>Buffer.byteLength(s,'utf8')<=72,'Password must be at most 72 bytes')}).strict();
export const loginSchema=z.object({email,password:z.string().min(1).max(72)}).strict();
const date=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s=>{const d=new Date(s);return !Number.isNaN(d.valueOf())&&d.toISOString().slice(0,10)===s},'Invalid date');
export const taskSchema=z.object({title:z.string().trim().min(1).max(120),description:z.string().max(2000).default(''),priority:z.enum(['low','medium','high']).default('medium'),status:z.enum(['pending','in-progress','completed']).default('pending'),category:z.string().trim().min(1).max(60).default('General'),deadline:date.nullable().default(null),subtasks:z.array(z.string().trim().min(1).max(200)).max(12).default([])}).strict();
export const patchSchema=taskSchema.partial().refine(v=>Object.keys(v).length>0,'No fields to update');
export const aiSchema=z.object({title:z.string().trim().min(1).max(120),context:z.string().max(500).default('')}).strict();
export function validate(schema,body){const parsed=schema.safeParse(body);if(!parsed.success)throw Object.assign(new Error(parsed.error.issues.map(i=>i.path.join('.')+': '+i.message).join('; ')),{status:400});return parsed.data;}