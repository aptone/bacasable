// Points d'accroche entre la simulation et l'interface, pour éviter les dépendances circulaires.
export const hooks = {
  toast(_msg, _ms) {},
  onFound(_id) {},
  openSynth() {},
};
