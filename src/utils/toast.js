import { toast } from 'react-hot-toast';

/**
 * Execute an async operation wrapped with loading / success / error toasts
 * and an `isProcessing` guard.
 *
 * @param {object}   opts
 * @param {function} opts.fn           - Async function to run
 * @param {string}   opts.loadingMsg   - Toast message while loading
 * @param {string}   opts.successMsg   - Toast message on success
 * @param {string}   [opts.successIcon]- Optional icon for the success toast
 * @param {function} opts.setProcessing - State setter for isProcessing flag
 * @returns {Promise<boolean>} true on success, false on error
 */
export const withToastAsync = async ({
  fn,
  loadingMsg,
  successMsg,
  successIcon,
  setProcessing,
}) => {
  setProcessing(true);
  const loadId = toast.loading(loadingMsg);
  try {
    await fn();
    const successOpts = { id: loadId };
    if (successIcon) successOpts.icon = successIcon;
    toast.success(successMsg, successOpts);
    return true;
  } catch (e) {
    toast.error(e.message || 'Terjadi kesalahan', { id: loadId });
    return false;
  } finally {
    setProcessing(false);
  }
};
