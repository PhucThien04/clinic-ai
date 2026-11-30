import type {ReactNode} from 'react';
import {Navigate} from 'react-router-dom';
import {useCurrentUser} from '../../hooks/useCurrentUser';
import {getActorWorkspace,isInternalStaffRole} from '../../utils/managementConfig';
import Layout from '../Layout/Layout';

export function PublicAccess({children}:{children:ReactNode}) {
  const user=useCurrentUser();
  const workspace=getActorWorkspace(user?.VaiTro);
  if(isInternalStaffRole(user?.VaiTro)&&workspace)return <Navigate to={workspace.path} replace/>;
  return <Layout>{children}</Layout>;
}
