const AdminAuth = (() => {
  let _user = null;

  function init() {
    _user = JSON.parse(localStorage.getItem('admin_user') || 'null');
    if (getToken() && !_user) {
      AdminApi.me().then(({ user }) => { _user = user; localStorage.setItem('admin_user', JSON.stringify(user)); })
        .catch(() => { logout(); });
    }
  }

  function getToken() { return localStorage.getItem('admin_token'); }
  function getUser() { return _user; }
  function isAuth() { return !!getToken(); }

  async function login(email, password) {
    const data = await AdminApi.login(email, password);
    localStorage.setItem('admin_token', data.token);
    localStorage.setItem('admin_user', JSON.stringify(data.user));
    _user = data.user;
    return data;
  }

  function logout() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    _user = null;
  }

  return { init, getToken, getUser, isAuth, login, logout };
})();
