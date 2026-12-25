import * as T from 'three'
import { c } from './kit.js'

// Recast the same paints as kneaded clay, forged armour, bright moulded plastic
// or pearlescent enamel. The palette is keyed by finish, including copies with decals.
const shades={
  white:  ['ffe8c4','738297','e4ebf9','acede9'],
  light:  ['fff0bf','c4d3db','ffffff','ccffff'],
  shade:  ['ecad68','425571','99bcde','397eac'],
  red:    ['ff5939','a53222','f52b21','ff3744'],
  crimson:['c84430','581f19','b51219','ab2560'],
  blue:   ['327aa9','263e60','005fd6','0856a5'],
  navy:   ['296677','1c293c','093aa5','103d85'],
  gold:   ['ffb722','f2b246','ffcb00','ffcd51'],
  rim:    ['ffd966','ffd070','fff037','fff9bc'],
  bronze: ['e48735','cc8633','ffae0a','fa8c4a'],
  steel:  ['cf936a','8495a9','a2c0d7','4ab7d0'],
  seal:   ['944630','40251f','1e3b5a','325f8b'],
  iron:   ['715064','364256','274473','123c69'],
  coal:   ['61444c','1f2430','172a42','143366'],
  gap:    ['572f2a','1b1c24','14253a','0e2954'],
  rubber: ['5e3842','361c17','17283c','123054'],
  tire:   ['80515a','332220','13233b','134976']
}
const paints=new Map<string,T.Color[]>()
export function livery(f,skin:number){
  if(!paints.size)for(const [name,tints] of Object.entries(shades)){
    paints.set(c[name].hex,tints.map(t=>new T.Color('#'+t)))
  }
  return paints.get(f.hex)?.[skin-3]
}
