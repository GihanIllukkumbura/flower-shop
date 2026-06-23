const Router = (() => {
  function navigate(page) { window.location.href = Utils.pageUrl(page); }
  function getParam(name) { return Utils.getParam(name); }
  function redirectIfNotAuth() { if (!Auth.isAuth()) { Utils.navigate('signin.html'); return true; } return false; }
  function redirectIfAuth() { if (Auth.isAuth()) { Utils.navigate('index.html'); return true; } return false; }
  return { navigate, getParam, redirectIfNotAuth, redirectIfAuth };
})();
