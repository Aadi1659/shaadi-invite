/* Invite details live in the link itself (after #i=), so nothing is stored on any server. */
window.InviteCodec=(function(){
  function b64u(bytes){let s="";for(let i=0;i<bytes.length;i++)s+=String.fromCharCode(bytes[i]);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
  function unb64u(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";const bin=atob(s);const out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out;}
  async function encode(obj){
    const bytes=new TextEncoder().encode(JSON.stringify(obj));
    if("CompressionStream" in window){
      const buf=await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer();
      return "z"+b64u(new Uint8Array(buf));
    }
    return "j"+b64u(bytes);
  }
  async function decode(s){
    s=decodeURIComponent(s); const kind=s[0], data=unb64u(s.slice(1));
    if(kind==="z") return JSON.parse(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text());
    return JSON.parse(new TextDecoder().decode(data));
  }
  return {encode,decode};
})();
