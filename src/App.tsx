/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import TerminalConsole from './components/TerminalConsole';

export default function App() {
  return (
    <main className="min-h-screen bg-[#07090e] text-gray-100 flex flex-col justify-start items-center py-8">
      <div className="w-full">
        <TerminalConsole />
      </div>
    </main>
  );
}
