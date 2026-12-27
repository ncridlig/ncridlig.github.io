import React from 'react';

import {
  Col,
} from "react-bootstrap";

const ExperienceCard = ({ data }) => {
  return (
    <Col lg="6">
      <div className="pb-5 text-center">
        <img
          className="bg-white mb-3 img-fluid"
          src={data.companylogo}
          alt=""
          width={data.logoWidth}
          height={80}
          loading="lazy"
          style={{ maxHeight: '80px' }}
        />
        <p className="lead">
          {data.role}
          <br />
          {data.date}
        </p>

      </div>
    </Col>
  );
}

export default ExperienceCard;