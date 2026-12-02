import {useSyncExternalStore} from 'react';
import {dismissToast,getToasts,subscribeToasts} from '../utils/toastBus';
export function useToasts(){return {items:useSyncExternalStore(subscribeToasts,getToasts),dismiss:dismissToast};}
