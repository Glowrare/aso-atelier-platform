import Call from '@/components/icons/Call';
import Chat from '@/components/icons/Chat';
import Mail from '@/components/icons/Mail';
import StyledLink from '@/components/ui/StyledLink';

const ContactCards = ({ className = '' }) => {
  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10 lg:gap-16 ${className}`}
    >
      <div className="bg-white shadow-lg px-5 py-6">
        <div className="flex gap-2 items-center mb-4">
          <Chat width={48} height={48} />
          <span>Chat with us</span>
        </div>
        <p className="mb-4 text-base leading-relaxed">
          Send the piece, the size, and the date you need it. A short note is
          enough to start a quote.
        </p>
        <StyledLink linkText="Write a note" path="/contact-us/write-message" />
      </div>
      <div className="bg-white shadow-lg px-5 py-6">
        <div className="flex gap-2 items-center mb-4">
          <Call width={48} height={48} />
          <span>Give us a call</span>
        </div>
        <p className="text-base leading-relaxed">
          The fitting line is open Tuesday to Saturday, 11:00 to 18:00. Have
          the order number ready if you are calling about a piece already on
          the table.
        </p>
        <p className="font-bold mt-4">
          Fitting line
          <br />
          1-800-555-0199
        </p>
      </div>
      <div className="bg-white shadow-lg px-5 py-6">
        <div className="flex gap-2 items-center mb-4">
          <Mail width={48} height={48} />
          <span>Write to us</span>
        </div>
        <p className="mb-4 text-base leading-relaxed">
          Measurements, cloth photos, and ceremony dates all belong in one
          message. We answer within one business day.
        </p>
        <StyledLink linkText="Message us" path="/contact-us/write-message" />
      </div>
    </div>
  );
};

export default ContactCards;
