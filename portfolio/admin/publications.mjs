// Keep the first publication timestamp when an existing project is edited,
// hidden, moved or restored. Draft-only work is stamped on its first publish.
export function stampProjectPublications(content, previous, { publish = false, now = new Date().toISOString() } = {}) {
    const existing = new Map((previous.categories || []).flatMap(category => category.projects || []).map(project => [project.id, project]));
    for (const category of content.categories) {
        for (const project of category.projects) {
            const recorded = existing.get(project.id)?.publishedAt;
            if (recorded) project.publishedAt = recorded;
            else {
                // A copied project must not inherit another project's date.
                delete project.publishedAt;
                if (publish && category.visible !== false && project.visible !== false && !project.placeholder && !project.archived) project.publishedAt = now;
            }
        }
    }
    return content;
}
