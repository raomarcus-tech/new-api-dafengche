/*
Copyright (C) 2025 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/

import React from 'react';

const Docs = () => {
  return (
    <div className='classic-page-fill flex flex-col pt-[60px] px-2'>
      <iframe
        title='大风车用户手册'
        src='/docs/user-guide.html'
        className='dafengche-docs-frame w-full flex-1 rounded-xl border border-solid border-semi-color-border'
        style={{
          minHeight: 'calc(100vh - 72px)',
        }}
      />
    </div>
  );
};

export default Docs;
