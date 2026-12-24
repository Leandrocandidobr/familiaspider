// The names on Manhattan's big map, in the island's frame (metres; x up the
// avenues, z toward the Rio East, the Empire State Building's centre at
// the origin). Each row is [name, x, z, kind, rank]; rank 1 shows on the
// whole island, 2 and 3 as the map comes closer (plot.js).
//
// Where each comes from (test/atlas.test.mjs checks them against the data):
// - a landmark the island builds stands at its own entry's point
//   (src/island/landmarks), the bridges and the statue at the points their
//   modules place them (src/island/water);
// - a park at the middle of its outline in the island's land file
//   (data/island, the city's parks data);
// - a neighbourhood, a square or a river at its published longitude and
//   latitude, taken into the frame by tools/island/project.mjs.
export const places = [
  // The neighbourhoods, south to north.
  ['Financial District',-4932,479,'area',1],
  ['Battery Park City',-4812,-244,'area',2],
  ['Tribeca',-4061,35,'area',2],
  ['Chinatown',-3635,920,'area',2],
  ['SoHo',-3070,221,'area',1],
  ['Lower East Side',-3263,1776,'area',2],
  ['Greenwich Village',-2138,-458,'area',1],
  ['East Village',-2084,1269,'area',2],
  ['Chelsea',-831,-1055,'area',1],
  ['Gramercy',-1083,715,'area',2],
  ['Murray Hill',355,769,'area',2],
  ['Midtown',696,-221,'area',1],
  ['Upper West Side',4167,-1311,'area',1],
  ['Upper East Side',3633,798,'area',1],
  ['Morningside Heights',6929,-1595,'area',2],
  ['Harlem',7738,-500,'area',1],
  ['East Harlem',6504,916,'area',2],
  ['Washington Heights',10952,-1596,'area',1],
  ['Inwood',14222,-1652,'area',1],
  // The water round the island.
  ['Rio Hudson',3862,-2550,'water',1],
  ['Rio East',261,1951,'water',1],
  ['Rio Harlem',8743,535,'water',1],
  ['Upper Bay',-7492,-135,'water',1],
  // The parks.
  ['Central Park',4134,-341,'park',1],
  ['Parque Riverside',6267,-1873,'park',2],
  ['Parque Fort Tryon',13261,-2176,'park',2],
  ['Parque Inwood Hill',14512,-2140,'park',2],
  ['Battery Park',-5647,223,'park',2],
  ['Parque Morningside',6685,-1063,'park',3],
  ['Parque Marcus Garvey',7163,92,'park',3],
  ['Parque Highbridge',10635,-1005,'park',3],
  ['Parque Carl Schurz',4319,1683,'park',3],
  ['Parque Bryant',602,-66,'park',3],
  ['Parque Madison Square',-700,169,'park',3],
  ['Union Square',-1412,325,'park',3],
  ['Parque Washington Square',-2193,65,'park',3],
  ['Parque Tompkins Square',-1975,1478,'park',3],
  ['Parque da Prefeitura',-4300,404,'park',3],
  // The great sights.
  ['Empire State Building',1,4,'sight',2],
  ['Times Square',890,-495,'sight',2],
  ['One World Trade Center',-4567,-126,'sight',2],
  ['Estátua da Liberdade',-8157,-1167,'sight',2],
  ['Ponte do Brooklyn',-4563,1426,'sight',2],
  ['Ponte de Manhattan',-4182,1824,'sight',2],
  ['Ponte Williamsburg',-2837,2855,'sight',2],
  ['Ponte Queensboro',2096,1593,'sight',2],
  ['Chrysler Building',732,595,'sight',2],
  ['Grand Central',818,396,'sight',2],
  ['Rockefeller Center',1318,-70,'sight',2],
  ['Hudson Yards',-60,-1460,'sight',2],
  // And closer in.
  ['Flatiron Building',-825,190,'sight',3],
  ['High Line',-343,-1381,'sight',3],
  ['Woolworth Building',-4423,261,'sight',3],
  ['Wall Street',-5012,452,'sight',3],
  ['432 Park Avenue',1845,334,'sight',3],
  ['Herald Square',47,-247,'sight',3],
  ['Columbus Circle',2065,-775,'sight',3]
]

// The bridges over the Rio East, as their modules lay them: from one end
// of the deck to the other, [x0, z0, x1, z1, width, kind].
export const ways = [
  [-4346,726,-4766,2080,26,'deck'],
  [-3528,986,-4641,2412,37,'deck'],
  [-2999,1648,-2741,3575,30,'deck'],
  [2102,997,2085,2655,28,'deck']
]
