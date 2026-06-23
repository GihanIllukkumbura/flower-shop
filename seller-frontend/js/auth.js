const SellerAuth = (() => {
  let _user = null;

  function init() {
    _user = JSON.parse(localStorage.getItem('seller_user') || 'null');
    if (getToken() && !_user) {
      Api.me().then(({ user }) => { _user = user; localStorage.setItem('seller_user', JSON.stringify(user)); })
        .catch(() => { logout(); });
    }
  }

  function getToken() { return localStorage.getItem('seller_token'); }
  function getUser() { return _user; }
  function isAuth() { return !!getToken(); }

  async function login(email, password) {
    const data = await Api.login(email, password);
    localStorage.setItem('seller_token', data.token);
    localStorage.setItem('seller_user', JSON.stringify(data.user));
    _user = data.user;
    return data;
  }

  function logout() {
    localStorage.removeItem('seller_token');
    localStorage.removeItem('seller_user');
    _user = null;
  }

  return { init, getToken, getUser, isAuth, login, logout };
})();
