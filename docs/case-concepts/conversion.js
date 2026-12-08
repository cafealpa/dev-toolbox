// Generated from src/tools/case-converter/logic.ts for the standalone design preview.
const formats = [
    { id: 'camel', name: 'camelCase', glyph: 'aA', color: 'purple' },
    { id: 'snake', name: 'snake_case', glyph: 'a_', color: 'green' },
    { id: 'pascal', name: 'PascalCase', glyph: 'Aa', color: 'blue' },
    { id: 'kebab', name: 'kebab-case', glyph: 'a-', color: 'amber' },
    { id: 'constant', name: 'CONSTANT_CASE', glyph: 'A_', color: 'rose' },
    { id: 'dot', name: 'dot.case', glyph: 'a.', color: 'teal' },
    { id: 'title', name: 'Title Case', glyph: 'Tt', color: 'purple' },
    { id: 'lower', name: 'lowercase', glyph: 'aa', color: 'blue' },
    { id: 'upper', name: 'UPPERCASE', glyph: 'AA', color: 'amber' },
];
function capitalize(word) {
    return word.replace(/^./u, (first) => first.toUpperCase());
}
function convertCase(input) {
    const words = input.normalize('NFC')
        .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
        .replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2')
        .match(/\p{L}[\p{L}\p{M}]*|\p{N}+/gu)
        ?.map((word) => word.toLowerCase()) ?? [];
    const capitalized = words.map(capitalize);
    return {
        camel: (words[0] ?? '') + capitalized.slice(1).join(''),
        snake: words.join('_'),
        pascal: capitalized.join(''),
        kebab: words.join('-'),
        constant: words.join('_').toUpperCase(),
        dot: words.join('.'),
        title: capitalized.join(' '),
        lower: input.toLowerCase(),
        upper: input.toUpperCase(),
    };
}
