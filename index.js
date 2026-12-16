/**
 * @format
 */

import { AppRegistry } from 'react-native';
import { App } from './src/App';
import { recordHeadlessRun } from './src/adhan/headlessCheck';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
// Background re-plan (feature 4 research R6). For now the on-phone check of tasks T007.
AppRegistry.registerHeadlessTask('TahaAdhanReplan', () => recordHeadlessRun);
