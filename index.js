/**
 * @format
 */

import { AppRegistry } from 'react-native';
import { App } from './src/App';
import { replanInBackground } from './src/adhan/sync';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
// The daily background re-plan (feature 4 research R6), run by AdhanRefreshWorker.
AppRegistry.registerHeadlessTask('TahaAdhanReplan', () => replanInBackground);
