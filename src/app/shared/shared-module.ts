import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Button } from './components/button/button';
import { InputField } from './components/input-field/input-field';

@NgModule({
  declarations: [Button, InputField],
  imports: [CommonModule],
})
export class SharedModule {}
