/* Simple hash‑router */
const Router = (() => {
    const routes = {};

    const register = (path, renderFn) => {
        routes[path] = renderFn;
    };

    const resolve = () => {
        const hash = location.hash || '#/dashboard';
        const [path, query] = hash.slice(1).split('?');
        const render = routes[path];
        if (render) {
            render(decodeURIComponent(query || ''));
        } else {
            document.getElementById('main-content').innerHTML = '<p>Page not found.</p>';
        }
    };

    window.addEventListener('hashchange', resolve);
    window.addEventListener('load', resolve);

    return { register };
})();