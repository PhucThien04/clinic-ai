export function resolveProfileId(profiles:{IdHoSoBenhNhan:string;ProfileIds?:string[]}[],requested:string|null|undefined):string|undefined {
  if(!requested)return undefined;
  return profiles.find(profile=>profile.IdHoSoBenhNhan===requested||profile.ProfileIds?.includes(requested))?.IdHoSoBenhNhan;
}
