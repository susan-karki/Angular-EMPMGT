import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

@Injectable({
  providedIn: 'root',
})
export class Toast {

  private options = {
    timeOut: 2000,
    progressBar: true,         
    progressAnimation: 'decreasing' as 'decreasing',
    positionClass: 'toast-top-right',
    closeButton: true,         
    easing: 'ease-in',
    easeTime: 200,
  };

  constructor(private toastr: ToastrService) {}

  success(message: string, title?: string){
    this.toastr.success(message, title, this.options);
  }

  error(message: string, title?: string){
    this.toastr.error(message, title, { ...this.options, timeOut: 3000 });
  }

  warning(message: string, title?: string){
    this.toastr.warning(message, title, this.options);
  }

  info(message: string, title?: string){
    this.toastr.info(message, title, this.options);
  }
}