function e(e){let t=/\r\n|[\n\r\u2028\u2029]/u,n=e.match(t)?.[0]??`
`,r=e.split(t),i=e.length>0&&r.at(-1)===``;return i&&r.pop(),{lines:r,separator:n,terminated:i}}export{e as t};