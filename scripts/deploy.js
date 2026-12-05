// Publish the site without local archive snapshots, including untracked files.
const path = require('path');
const ghpages = require('gh-pages');

const siteDirectory = path.resolve(__dirname, '..');
const options = {
  src: ['**/*', '!olds/**'],
};

ghpages.publish(siteDirectory, options, error => {
  if (error) {
    console.error(error.message);
    process.exitCode = 1;
    return;
  }
  console.log('Published (olds/ excluded).');
});
