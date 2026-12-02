# Changesets

Her kullanıcıya görünen değişiklik için `npm run changeset` çalıştırıp sürüm türünü (patch / minor / major)
ve kısa açıklamayı yazın. Oluşan `.md` dosyası değişiklikle birlikte commit'lenir.

`main` dalına gelen changeset'ler için GitHub Actions bir "Version Packages" PR'ı açar; o PR birleştirildiğinde
paket npm'e yayınlanır (bkz. `.github/workflows/release.yml`).
