import DEFAULT_AVATAR_BY_ROLE from "../config/defaultAvatars";

export function getAvatarUrl(avatarUrl, role) {
  const path = avatarUrl || DEFAULT_AVATAR_BY_ROLE[role];
  return `http://localhost:5001${path}`;
}
