const Auth = (() => {
  let _user = null;

  function init() {
    _user = JSON.parse(localStorage.getItem('bloom_user') || 'null');
    if (getToken() && !_user) {
      Api.me().then(({ user }) => { _user = user; localStorage.setItem('bloom_user', JSON.stringify(user)); })
        .catch(() => { localStorage.removeItem('bloom_token'); localStorage.removeItem('bloom_user'); });
    }
  }

  function getToken() { return localStorage.getItem('bloom_token'); }
  function getUser() { return _user; }
  function isAuth() { return !!getToken(); }

  async function login(email, password, accountType = 'user') {
    const data = await Api.login(email, password, accountType);
    localStorage.setItem('bloom_token', data.token);
    localStorage.setItem('bloom_user', JSON.stringify(data.user));
    _user = data.user;
    return data;
  }

  async function register(name, email, password) {
    const data = await Api.register(name, email, password);
    localStorage.setItem('bloom_token', data.token);
    localStorage.setItem('bloom_user', JSON.stringify(data.user));
    _user = data.user;
    return data;
  }

  function logout() {
    localStorage.removeItem('bloom_token');
    localStorage.removeItem('bloom_user');
    _user = null;
  }

  return { init, getToken, getUser, isAuth, login, register, logout };
})();
