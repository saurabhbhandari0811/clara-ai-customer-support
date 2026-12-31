import chunks from "../knowledge/returns.json";
export async function runBatch(env) {
  const model = "@cf/baai/bge-m3";
  const {data} = await env.AI.run(model, {text: chunks.map(c => c.text)});
  if(data.length !== 5 || !data.every(v=>v.length===1024 && v.every(Number.isFinite)))throw Error("Unexpected vector shape");
  return {model, records:chunks.map(({id},i)=>({id,values:data[i]}))};
}
