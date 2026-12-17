import { ThemeProvider } from "@sverg84/kkds-react";
import { DesignSystemBrowser } from './preview/DesignSystemBrowser';

function App() {
  return (
    <ThemeProvider>
      <DesignSystemBrowser />
    </ThemeProvider>
  );
}

export default App;
