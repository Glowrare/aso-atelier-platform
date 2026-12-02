'use client';

import Spinner from '@/components/anim/Spinner';
import SidebarLayout from '@/components/layout/SidebarLayout';
import BasicModal from '@/components/toast/BasicModal';
import HeadingOne from '@/components/typography/HeadingOne';
import StyledButton from '@/components/ui/StyledButton';
import { useEffect, useState } from 'react';

const ManageRequests = () => {
  const [messagesList, setMessagesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMessage, setselectedMessage] = useState(null);

  const showMessageModal = (message) => {
    setselectedMessage(message);
    setIsModalOpen(true);
  };

  const closeMessageModal = () => {
    setIsModalOpen(false);
    setselectedMessage(null);
  };

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/messages');
      const data = await response.json();

      if (response.ok) {
        setMessagesList(data.messages);
      } else {
        setError(data.error || 'Failed to fetch messages.');
      }
    } catch (err) {
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);
  return (
    <SidebarLayout>
      <HeadingOne>Manage Requests</HeadingOne>
      {loading ? (
        <div>
          <Spinner spinnerHeight="h-20" spinnerWidth="h-20" />
        </div>
      ) : (
        <>
          {error ? (
            <div className="text-center">
              <div className="text-2xl mb-6">Something Went wrong</div>
              <div>
                <StyledButton
                  btnText="Try again"
                  clickHandler={fetchMessages}
                />
              </div>
            </div>
          ) : (
            <>
              {messagesList.length > 0 ? (
                <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {messagesList.map((message, idx) => (
                    <li className="bg-white shadow-md px-2 py-4" key={idx}>
                      <div className="mb-3">From: {message.name}</div>
                      <div>Message:</div>
                      <p className="line-clamp-2 mb-5">{message.message}</p>
                      <StyledButton
                        btnText="View Details"
                        clickHandler={() => showMessageModal(message)}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="max-w-lg mx-auto bg-background/50 min-h-60 shadow-lg rounded-se-2xl px-5 py-8">
                  <p className="uppercase text-center">
                    No message to show at this time.
                  </p>
                </div>
              )}
            </>
          )}
        </>
      )}
      {selectedMessage && (
        <BasicModal
          isOpen={isModalOpen}
          onClose={closeMessageModal}
          closeOnOverlayClick={true}
          title="View Message"
          actionHandler={() => {}}
          actionLabel="Respond"
        >
          <div>
            Sent on:{' '}
            {new Date(
              selectedMessage.sentOn?.seconds * 1000
            ).toLocaleDateString()}
          </div>
          <div>From: {selectedMessage.name}</div>
          <div>Message:</div>
          <p className="">{selectedMessage.message}</p>
        </BasicModal>
      )}
    </SidebarLayout>
  );
};
export default ManageRequests;
