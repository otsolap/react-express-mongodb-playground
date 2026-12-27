export function AppHeader({ user, saving, onSignOut }) {
  return (
    <header className="header">
      <div className="header__bar">
        <div className="header__brand">
          <h1 className="header__title">Todo list</h1>
          <p className="header__slogan">react-express-mongodb-playground</p>
        </div>
        {user ? (
          <div className="header__account">
            <p className="header__user">{user.name}</p>
            <button type="button" onClick={onSignOut} disabled={saving}>
              Sign out
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
}
