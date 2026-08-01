const path = require('path');
const { CleanWebpackPlugin } = require('clean-webpack-plugin');

module.exports = {
  // Target Node.js — don't bundle built-in modules like 'fs', 'path', etc.
  target: 'node',

  // Entry point of the application
  entry: './src/index.ts',

  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'server.js',
  },

  resolve: {
    extensions: ['.ts', '.js'],
  },

  module: {
    rules: [
      {
        test: /\.ts$/,
        loader: 'esbuild-loader',
        options: {
          target: 'node20',
        },
        exclude: /node_modules/,
      },
    ],
  },

  // Don't bundle node_modules — they're available at runtime
  externalsPresets: { node: true },
  externals: [
    // Webpack externals for all node_modules
    function ({ context, request }, callback) {
      if (/^[a-z\-0-9]/.test(request)) {
        // External node module
        return callback(null, 'commonjs ' + request);
      }
      callback();
    },
  ],

  // Source maps for production debugging
  devtool: 'source-map',
};
