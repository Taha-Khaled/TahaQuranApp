/* eslint-env node */
// The phone's clock in tests is Cairo's (feature 3 times are shown in the phone's time zone).
module.exports = () => {
  process.env.TZ = 'Africa/Cairo';
};
