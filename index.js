/**
 * @format
 */

import { AppRegistry } from 'react-native';
import { App } from './src/App';
import { AdhanScreen } from './src/adhan/AdhanScreen';
import { replanInBackground } from './src/adhan/sync';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
// The adhan screen S15, shown by AdhanActivity over the lock screen (feature 4 research R5).
AppRegistry.registerComponent('TahaAdhan', () => AdhanScreen);
// The daily background re-plan (feature 4 research R6), run by AdhanRefreshWorker.
AppRegistry.registerHeadlessTask('TahaAdhanReplan', () => replanInBackground);
