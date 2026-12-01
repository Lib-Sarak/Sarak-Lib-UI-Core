export const SARAK_BUILD_INFO = {
    "baseCommit": "322e1b8e730c93b2f001f1ed312ac34a2ac41c2f",
    "baseCommitShort": "322e1b8",
    "builtAt": "2026-12-01T20:16:41.789Z",
    "libVersion": "9.0.0-rc.1",
    "note": "baseCommit é o commit SOBRE o qual este build foi gerado — não o commit que o publica (o dist/ é commitado depois de gerado, e o hash de um commit não pode conter o próprio hash). Para saber se o consumidor está atualizado, use o \"resolved\" do package-lock.json ou rode \"npm run sarak:check\"."
} as const;
