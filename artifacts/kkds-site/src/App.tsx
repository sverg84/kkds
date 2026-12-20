import { ThemeProvider } from "@sverg84/kkds-web";
import { DesignSystemBrowser } from './preview/DesignSystemBrowser';

function App() {
  return (
    <ThemeProvider>
      <DesignSystemBrowser />
    </ThemeProvider>
  );
}

export default App;
