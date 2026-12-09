import{i as e,n as t,r as n,t as r}from"./schema-BCazQrPs.js";function i(t,n){let r=`  `.repeat(n),i=e(t).map(({key:e,optional:t,values:i})=>{let o=/^[A-Za-z_$][\w$]*$/.test(e)?e:JSON.stringify(e);return r+`  `+o+(t?`?`:``)+`: `+a(i,n+1)+`;`});return i.length?`{
`+i.join(`
`)+`
`+r+`}`:`{}`}function a(e,t){let n=[...new Set(e.map(r))];return n.length?n.map(n=>n===`object`?i(e.filter(e=>r(e)===`object`),t):n===`array`?`Array<`+a(e.filter(Array.isArray).flat(1),t)+`>`:n).join(` | `):`unknown`}function o(e,r={}){return`export interface `+n(r.name,`Root`)+` `+i(t(e),0)}export{o as run};