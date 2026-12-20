import React from 'react'
import {test,expect,vi} from 'vitest'
import {render,fireEvent,screen} from '@testing-library/react'
import '../i18n/i18n'
import Label from '../components/UI/Label'
test('chip removal',()=>{
 const remove=vi.fn()
 render(<Label onClick={remove}>Tea</Label>)
 fireEvent.click(screen.getByText('Tea'))
 expect(remove).toHaveBeenCalledOnce()
})
