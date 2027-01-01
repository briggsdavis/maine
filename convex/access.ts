/*
 * Who may use /admin. There is no login, at the owner's request, so for now everyone may: whoever
 * opens /admin can read contacts, emails and analytics and change the site. Every function the admin
 * uses calls this first, so a login only has to be checked here. Being signed in is not enough by
 * itself for that check, as anyone can sign up.
 */
export function requireAdmin() {}
