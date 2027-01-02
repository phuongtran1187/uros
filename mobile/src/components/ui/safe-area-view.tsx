import { SafeAreaView as SafeAreaViewImpl } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';

// Uniwind styles only its own components; without this wrap className is
// ignored on iOS and a flex-1 screen loses its height.
const SafeAreaView = withUniwind(SafeAreaViewImpl);

export { SafeAreaView };
