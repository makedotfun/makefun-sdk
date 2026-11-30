export const COMPETITION_PICTURE_SIZES = [128, 512];
export const competitionPicturePath = (id, size) => `/api/competition-pictures/${id}/${size}.webp`;
export const competitionPicturePngPath = (id) => `/api/competition-pictures/${id}/512.png`;
export const isCompetitionPictureId = (v) => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);
//# sourceMappingURL=competitions.js.map