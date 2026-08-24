declare module 'midtrans-client' {
  interface SnapOptions {
    isProduction: boolean;
    serverKey: string;
    clientKey: string;
  }

  interface CoreApiOptions {
    isProduction: boolean;
    serverKey: string;
    clientKey: string;
  }

  interface Snap {
    createTransaction(params: any): Promise<{ token: string; redirect_url: string }>;
  }

  interface CoreApi {
    transaction: any;
    charge(params: any): Promise<any>;
    checkTransaction(params: any): Promise<any>;
  }

  class Snap {
    constructor(options: SnapOptions);
    createTransaction(params: any): Promise<{ token: string; redirect_url: string }>;
  }

  class CoreApi {
    constructor(options: CoreApiOptions);
    transaction: any;
  }

  const midtransClient: { Snap: typeof Snap; CoreApi: typeof CoreApi };
  export default midtransClient;
}