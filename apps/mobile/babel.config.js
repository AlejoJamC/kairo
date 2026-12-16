module.exports = function (api) {
  api.cache(true)
  return {
    // require.resolve() gives Metro an absolute path — needed because bun
    // hoists packages into .bun cache and Metro's transform worker can't
    // resolve bare strings from its own location.
    presets: [require.resolve('babel-preset-expo')],
  }
}
