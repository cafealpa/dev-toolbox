import{i as e,n as t,r as n,t as r}from"./schema-BCazQrPs.js";var i=new Set(`abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null _`.split(` `));function a(e){let t=e.replace(/[^A-Za-z0-9_$]/g,`_`)||`field`;return/^[A-Za-z_$]/.test(t)||(t=`_`+t),i.has(t)?t+`_`:t}function o(e,t){let n=e;for(let r=2;t.has(n);r++)n=e+r;return t.add(n),n}function s(i,s={}){let c=n(s.name,`RootDto`),l=new Set([c]),u=[];function d(e,t){let n=e.filter(e=>e!==null),i=[...new Set(n.map(r))];if(i.length!==1)return`java.lang.Object`;switch(i[0]){case`string`:return`java.lang.String`;case`boolean`:return`java.lang.Boolean`;case`number`:return n.every(e=>Number.isSafeInteger(e))?`java.lang.Long`:`java.math.BigDecimal`;case`array`:return`java.util.List<`+d(n.flat(1),t+`Item`)+`>`;case`object`:{let e=o(`Nested`+t,l),r=f(n,`    `);return u.push(`  public static class `+e+` {
`+r+`  }`),e}default:return`java.lang.Object`}}function f(t,n){let r=new Set;return e(t).map(({key:e,values:t})=>{let i=o(a(e),r),s=d(t,i.charAt(0).toUpperCase()+i.slice(1));return(i===e?``:n+`@com.fasterxml.jackson.annotation.JsonProperty(`+JSON.stringify(e)+`)
`)+n+`public `+s+` `+i+`;
`}).join(``)}let p=f(t(i),`  `);return`public class `+c+` {
`+p+(u.length?`
`+u.join(`

`)+`
`:``)+`}`}export{s as run};