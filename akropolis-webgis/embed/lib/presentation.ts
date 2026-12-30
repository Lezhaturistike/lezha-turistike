/** Flat layers remain queryable at zero opacity. Only suppress their visual
 * representation when the same structure is represented by a 3D model.
 * Failed external models retain a flat fallback. */
export function presentationMode(view3d:boolean,models:boolean,advancedCompatible:boolean,advancedLoaded:boolean,hasVolume:boolean):{flat:0|1;volume:boolean}{
 const enabled=view3d&&models;
 const volume=enabled&&hasVolume&&!advancedCompatible;
 return {flat:enabled&&(volume||advancedCompatible&&advancedLoaded)?0:1,volume};
}
