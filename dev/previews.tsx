import React from 'react';
import { ComponentPreview, Previews } from '@react-buddy/ide-toolbox-next';
import { ExampleLoaderComponent, PaletteTree } from './palette';

const ComponentPreviews = () => (
    <Previews palette={ <PaletteTree/> }>
      <ComponentPreview path="/PaletteTree">
        <PaletteTree/>
      </ComponentPreview>
      <ComponentPreview path="/ExampleLoaderComponent">
        <ExampleLoaderComponent/>
      </ComponentPreview>
    </Previews>
);

export default ComponentPreviews;
